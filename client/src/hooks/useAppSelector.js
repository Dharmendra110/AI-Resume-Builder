import { useSelector } from "react-redux";

export default function useAppSelector(selector, equalityFn) {
  return useSelector(selector, equalityFn);
}
