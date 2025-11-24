import { Injectable, BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';

@Injectable()
export class FileService {

  static getMulterConfig(destination: string) {
    return {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = `./uploads/${destination}`;

          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {

          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
          const ext = extname(file.originalname);
          const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
          cb(null, filename);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          cb(new BadRequestException('Seuls les fichiers image sont acceptés (jpg, jpeg, png, gif, webp)'), false);
        } else {
          cb(null, true);
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    };
  }

  static getFileUrl(filename: string, folder: string): string | null {
    if (!filename) return null;
    return `/uploads/${folder}/${filename}`;
  }


  static getFilenameFromUrl(url: string): string | null {
    if (!url) return null;
    const match = url.match(/\/uploads\/[^/]+\/(.+)$/);
    return match ? match[1] : null;
  }
}
