import { useContext, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import YoutubePlayerComponent from "./YoutubePlayerComponent.jsx";
import { ThemeContext } from "../contexts/ThemeContext.jsx";
import styles from "./MediaCarousel.module.css";

// Minimum horizontal travel (px) before a touch gesture counts as a swipe.
const SWIPE_THRESHOLD = 48;

function MediaCarousel({ project }) {
    const { theme } = useContext(ThemeContext);
    const [ activeIndex, setActiveIndex ] = useState(0);
    const [ activeProjectId, setActiveProjectId ] = useState(project?.id);
    const swipeStart = useRef(null);

    const projectId = project?.id;

    // A new project should always start from its first slide. Adjusting state
    // during render (instead of in an effect) avoids a flash of the old slide.
    if (projectId !== activeProjectId) {
        setActiveProjectId(projectId);
        setActiveIndex(0);
    }

    if (!project) return null;

    const BASEURL = import.meta.env.VITE_SERVER_URL;

    const mediaItems = [];

    if (project.video_ID) {
        mediaItems.push({ type: 'video', ID: project.video_ID });
    }

    // collect only present images safely
    const images = [
        project.image ? { type: 'image', src: `${BASEURL}/storage/${project.image}`, alt: project.alt_text || project.alt } : null,
        project.image_pt_1 ? { type: 'image', src: `${BASEURL}/storage/${project.image_pt_1}`, alt: project.alt_text_pt_1 } : null,
        project.image_pt_2 ? { type: 'image', src: `${BASEURL}/storage/${project.image_pt_2}`, alt: project.alt_text_pt_2 } : null,
        project.image_pt_3 ? { type: 'image', src: `${BASEURL}/storage/${project.image_pt_3}`, alt: project.alt_text_pt_3 } : null,
        project.image_pt_4 ? { type: 'image', src: `${BASEURL}/storage/${project.image_pt_4}`, alt: project.alt_text_pt_4 } : null,
    ].filter(Boolean); // remove all nulls

    mediaItems.push(...images);

    if (mediaItems.length === 0) return null;

    const count = mediaItems.length;
    const isSingle = count === 1;

    // Keep the index valid if the project changes between renders.
    const currentIndex = Math.min(activeIndex, count - 1);

    const goTo = (index) => {
        if (isSingle) return;
        setActiveIndex(((index % count) + count) % count);
    };

    const goPrev = () => goTo(currentIndex - 1);
    const goNext = () => goTo(currentIndex + 1);

    const handleKeyDown = (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            goPrev();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            goNext();
        } else if (event.key === 'Home') {
            event.preventDefault();
            goTo(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            goTo(count - 1);
        }
    };

    // Swipe navigation. Pointer events only reach the stage for the images:
    // the YouTube iframe keeps its own touch handling, so gestures meant for
    // the player (seek, volume, fullscreen) are never intercepted.
    const handlePointerDown = (event) => {
        if (event.pointerType === 'mouse' || isSingle) return;
        swipeStart.current = {
            x: event.clientX,
            y: event.clientY,
            id: event.pointerId,
        };
    };

    const handlePointerUp = (event) => {
        const start = swipeStart.current;
        swipeStart.current = null;

        if (!start || start.id !== event.pointerId) return;

        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;

        if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
            return;
        }

        if (deltaX < 0) {
            goNext();
        } else {
            goPrev();
        }
    };

    const handlePointerCancel = () => {
        swipeStart.current = null;
    };

    return (
        <section
            className={`${styles.carousel} ${theme === 'dark' ? styles.dark : styles.light}`}
            aria-roledescription="carousel"
            aria-label="Project gallery"
            onKeyDown={handleKeyDown}
        >
            <h2 className="mt-4 mb-3">Project Gallery</h2>

            <div className={styles.viewportRow}>
                {!isSingle && (
                    <button
                        type="button"
                        className={styles.control}
                        onClick={goPrev}
                        aria-label="Previous slide"
                    >
                        <FaChevronLeft aria-hidden="true" />
                    </button>
                )}

                <div
                    className={styles.stage}
                    role="group"
                    aria-label={isSingle ? 'Project media' : 'Project media. Use the left and right arrow keys to navigate.'}
                    tabIndex={isSingle ? undefined : 0}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerCancel}
                >
                    <div
                        className={styles.track}
                        style={{ transform: `translate3d(-${currentIndex * 100}%, 0, 0)` }}
                    >
                        {mediaItems.map((item, index) => {
                            const isActive = index === currentIndex;
                            const itemKey = item.type === 'video'
                                ? `video-${item.ID}`
                                : `image-${item.src}-${index}`;

                            return (
                                <div
                                    key={itemKey}
                                    className={`${styles.slide} ${isActive ? styles.slideActive : ''}`}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${index + 1} of ${count}`}
                                    aria-hidden={!isActive}
                                    inert={!isActive}
                                >
                                    {item.type === 'video' && (
                                        <YoutubePlayerComponent
                                            videoID={item.ID}
                                            title={`${project.title} - project demo video`}
                                            isActive={isActive}
                                        />
                                    )}

                                    {item.type === 'image' && (
                                        <>
                                            <img
                                                src={item.src}
                                                className={styles.image}
                                                alt={item.alt || `Image ${index + 1} of ${project.title || 'project'}`}
                                                draggable={false}
                                            />

                                            {item.alt && (
                                                <p className={styles.caption}>{item.alt}</p>
                                            )}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {!isSingle && (
                    <button
                        type="button"
                        className={styles.control}
                        onClick={goNext}
                        aria-label="Next slide"
                    >
                        <FaChevronRight aria-hidden="true" />
                    </button>
                )}
            </div>

            {!isSingle && (
                <div className={styles.dotsRow}>
                    <div className={styles.dots} role="group" aria-label="Choose slide">
                        {mediaItems.map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                className={`${styles.dot} ${index === currentIndex ? styles.dotActive : ''}`}
                                onClick={() => goTo(index)}
                                aria-label={`Go to slide ${index + 1} of ${count}`}
                                aria-current={index === currentIndex ? 'true' : undefined}
                            />
                        ))}
                    </div>
                </div>
            )}

            <p className="visually-hidden" aria-live="polite" aria-atomic="true">
                Slide {currentIndex + 1} of {count}
            </p>
        </section>
    );
}

export default MediaCarousel;
