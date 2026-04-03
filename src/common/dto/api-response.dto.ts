import { PageMetaDto } from './pagination.dto';

export class ApiResponseDto<T> {
  success: boolean;
  statusCode: number;
  data: T;
  timestamp: string;
  message?: string;

  constructor(statusCode: number, data: T, message?: string) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.data = data;
    this.timestamp = new Date().toISOString();
    if (message) this.message = message;
  }
}

export class PaginatedApiResponseDto<T> {
  success: boolean;
  statusCode: number;
  data: T[];
  meta: PageMetaDto;
  timestamp: string;

  constructor(statusCode: number, data: T[], meta: PageMetaDto) {
    this.success = true;
    this.statusCode = statusCode;
    this.data = data;
    this.meta = meta;
    this.timestamp = new Date().toISOString();
  }
}
