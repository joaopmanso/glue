//! GLUE for iPhone and iPad (ADR 0210, step 1): one window showing the live website, as GLUE Home's window does
//! (ADR 0159), so the app always has the latest GLUE. The website knows it's in the app by `?app=ios`.
//! Links that leave GLUE open in Safari, and so does GLUE's sign-in for the app (ADR 0211): Google's sign-in refuses
//! app web views. Safari hands the app a single-use code back by its `glueapp://signed-in?code=…` link; the page trades
//! it, with the secret it kept, for its own session.
use tauri::{Manager, Url, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_opener::OpenerExt;

/// The website, as the app opens it.
pub const URL: &str = "https://joaopmanso.github.io/glue/?app=ios#/";

/// Pages that stay in the app's window: GLUE's own, but not its sign-in for the app (`?app=signin`, Safari's). Anything
/// else opens in Safari.
pub fn stays(url: &Url) -> bool {
    match url.scheme() {
        "https" => {
            url.host_str() == Some("joaopmanso.github.io")
                && url.path().starts_with("/glue")
                && !url.query_pairs().any(|(k, v)| k == "app" && v == "signin")
        }
        "about" | "blob" | "data" => true,
        _ => false,
    }
}

/// The code in Safari's `glueapp://signed-in?code=…`, if that's what the link is.
pub fn sign_in_code(url: &Url) -> Option<String> {
    if url.scheme() != "glueapp" || url.host_str() != Some("signed-in") {
        return None;
    }
    url.query_pairs().find(|(k, _)| k == "code").map(|(_, v)| v.into_owned()).filter(|c| !c.is_empty())
}

/// Hands the code to the page: at once when it's listening, else kept for it to find as it starts.
pub fn sign_in_script(code: &str) -> String {
    let c = serde_json::Value::from(code);
    format!("window.__glueAppSignIn ? window.__glueAppSignIn({c}) : (window.__glueAppCode = {c});")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .setup(|app| {
            let handle = app.handle().clone();
            let mut b = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(URL.parse().unwrap()))
                .on_navigation(move |url| {
                    if stays(url) {
                        return true;
                    }
                    let _ = handle.opener().open_url(url.as_str(), None::<&str>);
                    false
                });
            // Opened by Safari's link (the app wasn't running): the page finds the code as it starts.
            let start = app.deep_link().get_current().ok().flatten().unwrap_or_default();
            if let Some(code) = start.iter().find_map(sign_in_code) {
                b = b.initialization_script(sign_in_script(&code));
            }
            b.build()?;
            // Brought back by Safari's link while running.
            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |e| {
                for code in e.urls().iter().filter_map(sign_in_code) {
                    if let Some(w) = handle.get_webview_window("main") {
                        let _ = w.eval(sign_in_script(&code));
                    }
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("GLUE didn't start");
}

#[cfg(test)]
mod tests {
    use super::*;
    fn u(s: &str) -> Url { s.parse().unwrap() }

    #[test]
    fn glue_stays_the_rest_goes_to_safari() {
        assert!(stays(&u(URL)));
        assert!(stays(&u("https://joaopmanso.github.io/glue/#/track/abc")));
        assert!(!stays(&u("https://joaopmanso.github.io/glue/?app=signin&challenge=x#/")));
        assert!(!stays(&u("https://joaopmanso.github.io/other/")));
        assert!(!stays(&u("https://accounts.google.com/")));
        assert!(!stays(&u("http://joaopmanso.github.io/glue/")));
    }

    #[test]
    fn safaris_link_gives_the_code() {
        assert_eq!(sign_in_code(&u("glueapp://signed-in?code=abc-_9")).as_deref(), Some("abc-_9"));
        assert_eq!(sign_in_code(&u("glueapp://signed-in")), None);
        assert_eq!(sign_in_code(&u("glueapp://other?code=x")), None);
        assert_eq!(sign_in_code(&u("https://signed-in/?code=x")), None);
    }

    #[test]
    fn the_code_is_quoted_for_the_page() {
        assert_eq!(sign_in_script("a\";x"), r#"window.__glueAppSignIn ? window.__glueAppSignIn("a\";x") : (window.__glueAppCode = "a\";x");"#);
    }
}
