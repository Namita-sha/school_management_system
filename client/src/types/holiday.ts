export interface Holiday {
  _id: string;
  title: string;
  date: string;
  description?: string;
}

export interface HolidayForm {
  title: string;
  date: string;
  description: string;
}
