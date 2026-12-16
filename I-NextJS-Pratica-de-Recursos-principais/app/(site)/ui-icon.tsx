const paths = {
  repo: "M5 19a3 3 0 0 1 3-3h12V3H8a3 3 0 0 0-3 3v13a3 3 0 0 0 3 3h12v-6M10 4v6l2-1 2 1V4",
  users: "M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm5-4a4 4 0 0 1 0 8m1 4q4 1 4 6",
  code: "m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  replay: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  share: "M12 15V2m-5 5 5-5 5 5M4 12v9h16v-9",
  pause: "M8 4v16M16 4v16",
  play: "M6 3v18l14-9Z",
  close: "M5 5l14 14M19 5 5 19",
  diagonal: "M5 19 19 5M6 5h13v13",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  loading: "M21 12a9 9 0 1 1-9-9",
  star: "m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z",
  eye: "M1 12Q12-4 23 12 12 28 1 12Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" className={name === "loading" ? "size-5 animate-spin" : "size-5 shrink-0"}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
