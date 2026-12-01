import { useCallback, useRef, useState } from 'react';
import { CloudUpload, FileImage, Loader2, Satellite, Trash2, XCircle } from 'lucide-react';
import { Panel } from '@/components/ui';
import { PageHeader } from '@/pages/LocationPage';
import { AiNotConnected } from '@/components/AiNotConnected';
import { formatBytes, REGIONS } from '@/lib/domain';
import type { UploadedImage } from '@/lib/types';
import type { PageId } from '@/lib/types';

const MAX_SIZE = 12 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'];

export function UploadPage({
  regionId,
  images,
  onAddImages,
  onRemoveImage,
  onNavigate,
}: {
  regionId: string | null;
  images: UploadedImage[];
  onAddImages: (images: UploadedImage[]) => void;
  onRemoveImage: (id: string) => void;
  onNavigate: (page: PageId) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [source, setSource] = useState<'satellite' | 'drone'>('satellite');
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      if (!regionId) {
        setError('Select a disaster location first — go to step 1, Disaster Location.');
        return;
      }
      setError(null);
      setReading(true);
      const list = Array.from(files);
      const next: UploadedImage[] = [];
      const problems: string[] = [];

      let pending = list.length;
      list.forEach((file) => {
        const done = (img: UploadedImage | null, problem?: string) => {
          if (img) next.push(img);
          if (problem) problems.push(problem);
          pending -= 1;
          if (pending === 0) {
            setReading(false);
            if (next.length > 0) onAddImages(next);
            if (problems.length > 0) setError(problems.join(' '));
          }
        };
        if (!ACCEPTED.includes(file.type)) {
          done(null, `${file.name}: unsupported format (use JPG, PNG, WEBP or TIFF). `);
          return;
        }
        if (file.size > MAX_SIZE) {
          done(null, `${file.name}: file is larger than 12 MB. `);
          return;
        }
        const reader = new FileReader();
        reader.onload = () =>
          done({
            id: crypto.randomUUID(),
            name: file.name,
            sizeBytes: file.size,
            type: file.type,
            source,
            dataUrl: String(reader.result),
            uploadedAt: new Date().toISOString(),
            regionId,
          });
        reader.onerror = () => done(null, `${file.name}: could not be read. `);
        reader.readAsDataURL(file);
      });
    },
    [regionId, source, onAddImages]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<CloudUpload size={18} />}
        title="Satellite & Drone Image Upload"
        desc="Bring pre- and post-flood imagery into the operations room. Files are held locally in this session and listed in the exported report."
      />

      {!regionId && (
        <div className="flex items-start gap-3 rounded-xl border border-orange-500/35 bg-orange-500/[0.07] px-4 py-3.5">
          <XCircle size={18} className="mt-0.5 shrink-0 text-orange-400" />
          <p className="text-sm text-orange-200">
            No disaster location selected yet. Open{' '}
            <button className="font-semibold underline underline-offset-2" onClick={() => onNavigate('location')}>
              Disaster Location
            </button>{' '}
            and pick a zone before uploading imagery.
          </p>
        </div>
      )}

      <AiNotConnected />

      <Panel title="Upload imagery">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="field-label mb-0 mr-1">Image source</span>
            {(['satellite', 'drone'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  source === s
                    ? 'border-blue-400/70 bg-blue-500/15 text-blue-200'
                    : 'border-navy-500/70 bg-navy-900 text-slate-400 hover:border-navy-400'
                }`}
              >
                <Satellite size={13} />
                {s === 'satellite' ? 'Satellite' : 'Drone'}
              </button>
            ))}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
              dragging
                ? 'border-blue-400 bg-blue-500/10'
                : 'border-navy-600/80 bg-navy-950/40 hover:border-navy-400 hover:bg-navy-900/60'
            }`}
          >
            {reading ? (
              <Loader2 size={30} className="animate-spin-slow text-blue-300" />
            ) : (
              <CloudUpload size={30} className="text-slate-500" />
            )}
            <div>
              <p className="text-sm font-semibold text-slate-200">
                {reading ? 'Reading files…' : 'Drop images here or click to browse'}
              </p>
              <p className="mt-1 text-xs text-slate-500">JPG, PNG, WEBP or TIFF · up to 12 MB each</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(',')}
              multiple
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">{error}</p>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {images.map((img) => (
                <div key={img.id} className="group overflow-hidden rounded-xl border border-navy-600/60 bg-navy-950/60">
                  <div className="relative h-40 w-full overflow-hidden bg-navy-900">
                    <img src={img.dataUrl} alt={img.name} className="h-full w-full object-cover" />
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-navy-950/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      <Satellite size={10} />
                      {img.source}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-200" title={img.name}>
                        <FileImage size={11} className="mr-1 inline text-slate-500" />
                        {img.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {formatBytes(img.sizeBytes)} · {new Date(img.uploadedAt).toLocaleTimeString('en-IN')}
                      </p>
                    </div>
                    <button
                      onClick={() => onRemoveImage(img.id)}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-500/15 hover:text-red-300"
                      aria-label={`Remove ${img.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-navy-700/60 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              {images.length} image{images.length === 1 ? '' : 's'} in session ·{' '}
              {regionId ? `zone: ${REGIONS.find((r) => r.id === regionId)?.name}` : 'no zone selected'}
            </p>
            <button className="btn-primary" disabled={!regionId || images.length === 0} onClick={() => onNavigate('detection')}>
              Proceed to AI Detection
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
