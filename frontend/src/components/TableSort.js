'use client';
import {useState} from 'react';

export function useTableSort(rows) {
  const [sort, setSort] = useState({key: null, direction: 'asc'});
  function toggleSort(key) {
    setSort(previous => ({key, direction: previous.key === key && previous.direction === 'asc' ? 'desc' : 'asc'}));
  }
  const sorted = sort.key ? [...rows].sort((a, b) => {
    const left = a[sort.key], right = b[sort.key];
    if (left == null || left === '') return right == null || right === '' ? 0 : 1;
    if (right == null || right === '') return -1;
    const result = ['purchase_price', 'sale_price'].includes(sort.key) ? Number(left) - Number(right) : String(left).localeCompare(String(right), undefined, {numeric: true, sensitivity: 'base'});
    return sort.direction === 'asc' ? result : -result;
  }) : rows;
  return {sorted, sort, toggleSort, resetSort: () => setSort({key: null, direction: 'asc'})};
}
export function SortHeader({label, field, sort, onSort}) {
  const active = sort.key === field;
  return <th scope="col" aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}><button type="button" className="sort-header" onClick={() => onSort(field)}>{label}<span aria-hidden="true">{active ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}</span></button></th>;
}
