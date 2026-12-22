import JSZip from 'jszip';
import type { GeneratedFile, TargetPlatform } from '../types/config';
import { slugify } from './utils';

export async function exportConfigAsZip(
  files: GeneratedFile[],
  projectName: string,
  platform: TargetPlatform
): Promise<void> {
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeProject = slugify(projectName, 'vexiaro-config');

  link.href = url;
  link.download = `${safeProject}-${platform}-config.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
