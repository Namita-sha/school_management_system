import api from './api';
import type { Holiday, HolidayForm } from '../types/holiday';

export const getHolidays = async (year: number): Promise<Holiday[]> => {
  const res = await api.get<{ holidays: Holiday[] }>('/holidays', { params: { year } });
  return res.data.holidays;
};

export const addHoliday = async (form: HolidayForm) => {
  const res = await api.post('/holidays', form);
  return res.data;
};

export const updateHoliday = async (id: string, form: HolidayForm) => {
  const res = await api.put(`/holidays/${id}`, form);
  return res.data;
};

export const deleteHoliday = async (id: string) => {
  const res = await api.delete(`/holidays/${id}`);
  return res.data;
};
