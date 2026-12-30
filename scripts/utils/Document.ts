export class DocumentUtil {
  static async download(url: string, filename: string): Promise<void> {
    let response = await fetch(url)
    if (response.ok) {
      let blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    }
  }
}
