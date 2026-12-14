// Shared by texture packing and both offline NYC viewers.
export const worldSheets={
  branches:['branches'],wildplants:['wildplants'],
  fronts:['shops','stores','market','wallpaint'],rooms:['windows','sashes'],
  trades:['fastfood','bodegas','smoke','nails'],
  entries:['entries'],prewar:['prewar'],modern:['modern'],
  retail:['shops','stores','market','fastfood','bodegas','smoke','nails']
}
export const worldArt=Object.keys(worldSheets)

// Source tile bounds in pixels where the generator included margins.
export const strips={
  bodegas:[[0,0,1086,359],[0,365,1086,722],[0,729,1086,1085],[0,1093,1086,1448]],
  smoke:[[0,0,1254,313],[0,317,1254,628],[0,636,1254,942],[0,949,1254,1254]],
  nails:[[96,1,950,366],[58,390,981,755],[52,779,974,1142],[37,1171,995,1522]]
}
