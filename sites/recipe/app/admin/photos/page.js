import OrphanPhotos from '../../../components/OrphanPhotos.js';

export const dynamic = 'force-dynamic';

export default function AdminPhotosPage() {
  return (
    <div>
      <h2>Photo cleanup</h2>
      <p className="muted">
        Uploaded photos that no recipe version points at anymore — replaced
        photos and uploads from adds that didn&apos;t save. Relink one to a
        version (for example, an older waffle photo back onto Waffles), or
        delete it. Photos still used by a recipe never appear here.
      </p>
      <OrphanPhotos />
    </div>
  );
}
