import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { logEvent } from "firebase/analytics";
import { analyticsListo } from "./Component/confgSDK/SDK";

export default function AnalyticsTracker() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
        analyticsListo.then((analytics) => {
            if (!analytics) return;
            logEvent(analytics, "page_view", {
                page_path: pathname,
                page_location: window.location.href,
                page_title: document.title,
            });
        });
    }, [pathname]);

    return null;
}
