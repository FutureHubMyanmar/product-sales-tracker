const icons = {
  add: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
  invoice: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></>,
  save: <><path d="M5 3h12l3 3v15H4V3h1Z"/><path d="M8 3v6h8V3M8 21v-8h8v8"/></>,
  cancel: <path d="M6 6l12 12M18 6 6 18" />,
  upload: <><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 16v4h16v-4"/></>,
  download: <><path d="M12 4v12m-4-4 4 4 4-4"/><path d="M4 17v3h16v-3"/></>,
  print: <><path d="M6 9V3h12v6M6 17H4V9h16v8h-2"/><path d="M6 14h12v7H6zM17 11h.01"/></>,
  pdf: <><path d="M6 3h8l4 4v14H6zM14 3v5h4"/><path d="M9 13h6m-6 3h6"/></>,
  confirm: <path d="m5 12 4 4L19 6" />,
  login: <><path d="M14 4h5v16h-5M4 12h11m-4-4 4 4-4 4"/></>,
};
export default function ButtonIcon({name}) {return <svg className="button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;}
