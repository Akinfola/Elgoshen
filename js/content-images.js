(function () {
    "use strict";

    var scriptUrl = document.currentScript && document.currentScript.src;
    var siteRoot = scriptUrl ? new URL('../', scriptUrl) : new URL('./', document.baseURI);

    function replaceImages(images) {
        Object.keys(images).forEach(function (key) {
            var image = images[key];
            if (!image) return;

            document.querySelectorAll('img[data-site-image="' + key + '"]').forEach(function (element) {
                element.src = new URL(String(image).replace(/^\/+/, ''), siteRoot).href;
            });
        });
    }

    var imageDataUrl = scriptUrl ? new URL('../data/site-images.json', scriptUrl) : new URL('data/site-images.json', siteRoot);

    fetch(imageDataUrl, { cache: 'no-store' })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (content) {
            if (content && content.images) replaceImages(content.images);
        })
        .catch(function () {
            // The page continues to use its built-in images when the CMS data is unavailable.
        });
})();
