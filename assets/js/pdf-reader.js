(() => {
    'use strict';

    const initReader = (reader) => {
        if (reader.dataset.pdfReaderBound === 'true') return;
        reader.dataset.pdfReaderBound = 'true';

        const source = reader.dataset.pdfSrc;
        const worker = reader.dataset.pdfWorker;
        const status = reader.querySelector('.pdf-reader__status');
        const canvasHost = reader.querySelector('.pdf-reader__viewport');
        const controls = reader.querySelector('.pdf-reader__controls');
        const prevButton = reader.querySelector('.pdf-reader__prev');
        const nextButton = reader.querySelector('.pdf-reader__next');
        const indicator = reader.querySelector('.pdf-reader__page-indicator');

        if (!source || !status || !canvasHost || !controls || !prevButton || !nextButton || !indicator) return;

        const showError = (message) => {
            status.textContent = message;
            status.hidden = false;
            controls.hidden = true;
        };

        if (!window.pdfjsLib) {
            showError('笔记加载失败，请刷新页面重试。');
            return;
        }

        if (worker) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker;
        }

        let pdf = null;
        let currentPage = 1;
        let renderSequence = 0;
        let renderTask = null;
        let resizeTimer = null;
        let lastWidth = 0;

        const updateControls = () => {
            indicator.textContent = `${currentPage} / ${pdf.numPages}`;
            prevButton.disabled = currentPage <= 1;
            nextButton.disabled = currentPage >= pdf.numPages;
        };

        const renderPage = async (pageNumber) => {
            if (!pdf) return;

            const sequence = ++renderSequence;
            currentPage = Math.min(Math.max(pageNumber, 1), pdf.numPages);
            updateControls();

            if (renderTask) {
                renderTask.cancel();
                renderTask = null;
            }

            try {
                const page = await pdf.getPage(currentPage);
                if (sequence !== renderSequence) return;

                const baseViewport = page.getViewport({ scale: 1 });
                const availableWidth = canvasHost.clientWidth;
                if (!availableWidth) return;

                lastWidth = availableWidth;
                const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
                const pageViewport = page.getViewport({ scale: (availableWidth / baseViewport.width) * pixelRatio });
                const canvas = document.createElement('canvas');

                canvas.className = 'pdf-reader__canvas';
                canvas.width = Math.floor(pageViewport.width);
                canvas.height = Math.floor(pageViewport.height);
                canvas.setAttribute('role', 'img');
                canvas.setAttribute('aria-label', `${reader.dataset.pdfTitle || 'PDF'} 第 ${currentPage} 页`);

                const context = canvas.getContext('2d', { alpha: false });
                if (!context) throw new Error('Unable to create canvas context');

                context.fillStyle = '#ffffff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                renderTask = page.render({ canvasContext: context, viewport: pageViewport });

                await renderTask.promise;
                if (sequence !== renderSequence) return;

                const oldCanvas = canvasHost.querySelector('.pdf-reader__canvas');
                if (oldCanvas) {
                    oldCanvas.replaceWith(canvas);
                } else {
                    canvasHost.appendChild(canvas);
                }
                status.hidden = true;
                controls.hidden = false;
            } catch (error) {
                if (error && error.name === 'RenderingCancelledException') return;
                if (sequence !== renderSequence) return;
                console.error(error);
                showError('笔记加载失败，请刷新页面重试。');
            }
        };

        prevButton.addEventListener('click', () => {
            if (pdf && currentPage > 1) renderPage(currentPage - 1);
        });

        nextButton.addEventListener('click', () => {
            if (pdf && currentPage < pdf.numPages) renderPage(currentPage + 1);
        });

        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(() => {
                if (!pdf) return;

                const width = canvasHost.clientWidth;
                if (!width || width === lastWidth) return;

                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => renderPage(currentPage), 150);
            });
            observer.observe(canvasHost);
        }

        window.pdfjsLib.getDocument({ url: source }).promise
            .then((document) => {
                pdf = document;
                return renderPage(1);
            })
            .catch((error) => {
                console.error(error);
                showError('笔记加载失败，请刷新页面重试。');
            });
    };

    const init = () => {
        document.querySelectorAll('.pdf-reader').forEach(initReader);
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
