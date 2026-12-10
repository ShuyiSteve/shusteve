import { Download, FileText } from 'lucide-react'
import { RESUME_PDF } from '../config/resume'

// The whole card is one link, so clicking anywhere on it downloads the PDF.
export default function ResumeDownload() {
  return (
    <a
      href={RESUME_PDF}
      download="Shuyi_Wang_Resume.pdf"
      className="card card-hover group flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <span className="flex items-center gap-4">
        <span className="accent-tile h-12 w-12">
          <FileText size={22} strokeWidth={1.75} />
        </span>
        <span>
          <span className="block text-[17px] font-semibold text-neutral-900">
            Download my resume
          </span>
          <span className="mt-0.5 block text-sm text-neutral-500">PDF · 1 page</span>
        </span>
      </span>
      <span className="btn-primary justify-center">
        <Download size={15} /> Download
      </span>
    </a>
  )
}
