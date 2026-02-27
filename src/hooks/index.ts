import {useSelector, useDispatch} from 'react-redux';
import type {RootState, AppDispatch} from '../store';

export const useAppSelector: <T>(selector: (state: RootState) => T) => T =
  useSelector;

export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();
