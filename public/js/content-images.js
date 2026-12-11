(function () {
    "use strict";

    function replaceImages(images) {
        Object.keys(images).forEach(function (key) {
            var image = images[key];
            if (!image) return;

            document.querySelectorAll('img[data-site-image="' + key + '"]').forEach(function (element) {
                element.src = image.charAt(0) === '/' ? image : '/' + image;
            });
        });
    }

    fetch('/data/site-images.json', { cache: 'no-store' })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (content) {
            if (content && content.images) replaceImages(content.images);
        })
        .catch(function () {
            // The page continues to use its built-in images when the CMS data is unavailable.
        });
})();
