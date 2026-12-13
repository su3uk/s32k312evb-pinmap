// PDF를 브라우저 안에서 한 쪽씩 읽어 결선을 찾음 (큰 파일도 쪽 단위로 처리)
import { groupRows, parsePage, summarize } from './wiring.js'

let pdfjsPromise = null

// 첫 사용 때만 pdf.js를 불러와 처음 화면은 가볍게 유지
function loadPdfjs() {
  pdfjsPromise ??= Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]).then(([pdfjs, worker]) => {
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
    return pdfjs
  })
  return pdfjsPromise
}

/**
 * @param {File} file
 * @param {{ onProgress?: (done: number, total: number) => void, signal?: AbortSignal }} opts
 */
export async function readWiringPdf(file, { onProgress, signal } = {}) {
  const pdfjs = await loadPdfjs()
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: `${import.meta.env.BASE_URL}pdfjs/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${import.meta.env.BASE_URL}pdfjs/standard_fonts/`,
  })
  const abort = () => task.destroy()
  signal?.addEventListener('abort', abort)
  try {
    const doc = await task.promise
    const found = []
    let textChars = 0
    onProgress?.(0, doc.numPages)
    for (let p = 1; p <= doc.numPages; p++) {
      if (signal?.aborted) throw new DOMException('취소됨', 'AbortError')
      const page = await doc.getPage(p)
      const { items } = await page.getTextContent()
      textChars += items.reduce((s, it) => s + (it.str?.trim().length || 0), 0)
      found.push(...parsePage(groupRows(items), p))
      page.cleanup()
      onProgress?.(p, doc.numPages)
    }
    return { parts: summarize(found), pages: doc.numPages, hasText: textChars > 0 }
  } finally {
    signal?.removeEventListener('abort', abort)
    task.destroy()
  }
}
