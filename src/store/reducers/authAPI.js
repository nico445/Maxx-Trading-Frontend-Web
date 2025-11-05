import { setCredentials, setLoading, setError } from './authSlice';
import { API_ROUTES } from '../../config/apiEndpoints';
import axios from 'axios';

export const loginUser = (email, password) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await axios.post(API_ROUTES.LOGIN_URL, { email, password });
    const { token, user } = data || {};
    dispatch(setCredentials({ token, userId: user?.id ?? null }));
    dispatch(setError(null));
  } catch (error) {
    dispatch(setError(error?.response?.data?.message || 'Error al iniciar sesión'));
  } finally {
    dispatch(setLoading(false));
  }
};
