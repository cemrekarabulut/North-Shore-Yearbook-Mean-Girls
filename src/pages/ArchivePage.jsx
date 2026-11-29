import { useArchive } from '../hooks/useArchive'

// Only directory routes need the live catalog and its offline snapshot.
export default function ArchivePage({ source, Page }) {
  const archive = useArchive(source)
  return <Page archive={archive} />
}
