// Keep the adapted OpenStreetMap datasets independently readable. The
// deployed copy and the single-file model can both be used without Vite.
export const stationData=['platforms','remnants','map-platforms','sunnyside','canarsie-yard','coney','coney-coast','corona','streets']
  .map(name=>'nyc-'+name+'.json')
