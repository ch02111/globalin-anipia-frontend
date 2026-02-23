export type ApiErrorResponse = {
  message: string;
  status: number;
  errors: FieldError[];
};

export type FieldError = {
  field: string;
  value: string;
  reason: string;
};