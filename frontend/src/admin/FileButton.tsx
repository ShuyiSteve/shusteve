export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif'

export default function FileButton({ label, accept, multiple, onFiles }: {
  label: string
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
}) {
  return (
    <label className="button file-button">
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = '' // so the same file can be picked again
          onFiles(files)
        }}
      />
    </label>
  )
}
