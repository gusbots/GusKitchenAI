import OrphanPhotos from '../../../components/OrphanPhotos.js';

export const dynamic = 'force-dynamic';

export default function AdminPhotosPage() {
  return (
    <div>
      <h2>Photo cleanup</h2>
      <p className="muted">
        Duplicate copies of photos recipes already use, truly unlinked
        uploads, and — for reference — the linked photos themselves.
        Only unlinked copies can be relinked or deleted; a photo a recipe
        uses is never deletable here. <a href="/settings">Back to Settings</a>
      </p>
      <OrphanPhotos />
    </div>
  );
}
