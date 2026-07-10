import { useEffect } from 'react';

export default function TikTokEmbed({ url }) {
    useEffect(() => {
        const scriptId = 'tiktok-embed-script';
        const existingScript = document.getElementById(scriptId);

        if (!existingScript) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = 'https://www.tiktok.com/embed.js';
            script.async = true;
            document.body.appendChild(script);
        } else {
            if (window.tiktokEmbedLoad) {
                window.tiktokEmbedLoad();
            }
        }
    }, []);

    // Extract video ID from URL
    const getVideoId = (url) => {
        const match = url.match(/video\/(\d+)/);
        return match ? match[1] : null;
    };

    const videoId = getVideoId(url);

    if (!videoId) {
        return <p className="text-red-500">Invalid TikTok URL</p>;
    }

    return (
        <div className="flex justify-center my-4 bg-transparent">
            <blockquote
                className="tiktok-embed bg-transparent"
                cite={url}
                data-video-id={videoId}
                style={{ maxWidth: '605px', minWidth: '325px', backgroundColor: 'transparent' }}
            >
                <section></section>
            </blockquote>
        </div>
    );
}
