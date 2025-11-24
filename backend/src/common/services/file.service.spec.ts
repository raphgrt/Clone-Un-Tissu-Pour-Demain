import { FileService } from './file.service';
import { BadRequestException } from '@nestjs/common';

describe('FileService', () => {
  it('should be defined', () => {
    expect(FileService).toBeDefined();
  });

  describe('getMulterConfig', () => {
    it('should return multer configuration with correct storage settings', () => {
      const config = FileService.getMulterConfig('avatars');

      expect(config).toHaveProperty('storage');
      expect(config).toHaveProperty('fileFilter');
      expect(config).toHaveProperty('limits');
      expect(config.limits.fileSize).toBe(5 * 1024 * 1024);
    });

    it('should reject non-image files', () => {
      const config = FileService.getMulterConfig('avatars');
      const file = {
        mimetype: 'application/pdf',
        originalname: 'document.pdf',
      } as Express.Multer.File;

      const callback = jest.fn();
      config.fileFilter(null, file, callback);

      expect(callback).toHaveBeenCalledWith(
        expect.any(BadRequestException),
        false,
      );
    });

    it('should accept image files', () => {
      const config = FileService.getMulterConfig('avatars');
      const file = {
        mimetype: 'image/jpeg',
        originalname: 'photo.jpg',
      } as Express.Multer.File;

      const callback = jest.fn();
      config.fileFilter(null, file, callback);

      expect(callback).toHaveBeenCalledWith(null, true);
    });
  });

  describe('getFileUrl', () => {
    it('should generate correct file URL', () => {
      const filename = 'avatar-12345.jpg';
      const folder = 'avatars';

      const url = FileService.getFileUrl(filename, folder);

      expect(url).toBe('/uploads/avatars/avatar-12345.jpg');
    });

    it('should return null for empty filename', () => {
      const url = FileService.getFileUrl('', 'avatars');

      expect(url).toBeNull();
    });

    it('should return null for null filename', () => {
      const url = FileService.getFileUrl(null as any, 'avatars');

      expect(url).toBeNull();
    });
  });

  describe('getFilenameFromUrl', () => {
    it('should extract filename from URL', () => {
      const url = '/uploads/avatars/avatar-12345.jpg';

      const filename = FileService.getFilenameFromUrl(url);

      expect(filename).toBe('avatar-12345.jpg');
    });

    it('should return null for invalid URL', () => {
      const url = '/invalid/path';

      const filename = FileService.getFilenameFromUrl(url);

      expect(filename).toBeNull();
    });

    it('should return null for empty URL', () => {
      const filename = FileService.getFilenameFromUrl('');

      expect(filename).toBeNull();
    });

    it('should return null for null URL', () => {
      const filename = FileService.getFilenameFromUrl(null as any);

      expect(filename).toBeNull();
    });
  });
});
