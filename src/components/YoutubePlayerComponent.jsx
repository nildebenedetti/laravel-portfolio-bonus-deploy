import { useEffect, useRef, useState } from "react";
import styles from "./YoutubePlayerComponent.module.css";

// Accepts a bare YouTube id or a full YouTube URL and returns a safe 11-char id
function extractVideoId(value) {
    if (!value) return null;

    const raw = String(value).trim();
    const urlMatch = raw.match(/(?:youtu\.be\/|[?&]v=|embed\/)([A-Za-z0-9_-]{11})/);
    const candidate = urlMatch ? urlMatch[1] : raw;

    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

function YoutubePlayerComponent({ videoID, title = "YouTube video player", isActive = true }) {
    const [ isLoaded, setIsLoaded ] = useState(false);
    const iframeRef = useRef(null);

    const videoId = extractVideoId(videoID);

    // When the carousel moves away from this slide, pause the embed so the
    // video does not keep playing (audio included) off-screen. The iframe
    // stays mounted, so returning to the slide keeps the playback position.
    useEffect( () => {
        if (isActive) return;

        const frame = iframeRef.current;

        frame?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
            'https://www.youtube.com'
        );
    }, [ isActive ]);

    // No valid video: render nothing instead of a permanent "Loading video..."
    if (!videoId) return null;

    // fs=1 keeps YouTube's fullscreen button enabled; allowFullScreen on the
    // iframe is what lets the browser honour it (Safari in particular).
    // enablejsapi=1 is required for the postMessage pause command above.
    const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1&fs=1&enablejsapi=1`;
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

    return (
        <figure className={styles.player}>
            <div
                className={`${styles.frame} ${isLoaded ? styles.isLoaded : ""}`}
                aria-busy={!isLoaded}
            >
                {!isLoaded && (
                    <div className={styles.placeholder} aria-hidden="true">
                        <div className={styles.spinner} />
                        <span className={styles.placeholderText}>Loading video...</span>
                    </div>
                )}

                <iframe
                    ref={iframeRef}
                    className={styles.iframe}
                    src={embedUrl}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    onLoad={() => setIsLoaded(true)}
                />
            </div>

            {/* <figcaption className={styles.caption}>
                <a
                    className={styles.externalLink}
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Project Demo Video
                </a>
            </figcaption> */}
        </figure>
    );
}

export default YoutubePlayerComponent;
