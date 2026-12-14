"""Supplement Coney Island's yard survey with the parks and coast.

© OpenStreetMap contributors, ODbL 1.0. The Coney Island shoreline
comes from NYC planimetric hydrography. See coney.py for dependencies.
"""
import json
import numpy as np
import osmium as osm
import shapely as sh

from coney import CACHE, DATA, pack, survey
from hydrography import project, survey as hydrography


def attractions():
    path=CACHE/'attractions.json'
    if path.exists():
        return json.loads(path.read_text())
    tags=['attraction','tourism','leisure','man_made','building','natural','name','roller_coaster','waterway','sport']
    src=CACHE.parent/'osm/NewYork.osm.pbf'
    fp=osm.FileProcessor(src).with_locations().with_filter(osm.filter.KeyFilter(*tags))
    result=[]
    for e in fp:
        if e.is_relation():continue
        if e.is_node():
            if not(-74.006<e.lon<-73.954 and 40.567<e.lat<40.590):continue
            xy=[[e.lon,e.lat]]
        else:
            if len(e.nodes)<2:continue
            n=e.nodes[0]
            if not n.location.valid() or not(-74.02<n.lon<-73.94 and 40.55<n.lat<40.604):continue
            xy=[[n.lon,n.lat] for n in e.nodes if n.location.valid()]
            if len(xy)<2 or not any(-74.006<x<-73.954 and 40.567<y<40.59 for x,y in xy):continue
        result.append([e.id,dict(e.tags),project(np.array(xy)).round(2).tolist()])
    path.write_text(json.dumps(result,separators=(',',':')))
    return result


def generate():
    features={i:p for i,t,p in survey()+attractions()}
    water,_,_=hydrography('beach',(-74.012,-73.952,40.560,40.579,.61))
    ocean=max(sh.get_parts(water),key=lambda p:p.area)
    def coordinates(*ids):
        rows=[sh.LineString(features[i]) for i in ids]
        return pack(sh.line_merge(sh.MultiLineString(rows)),.176)
    def centre(i):
        p=features[i]
        x,z=p[0] if len(p)==1 else sh.Polygon(p).centroid.coords[0]
        return [round(x,1),round(z,1)]
    # Smaller rides and tents on the two midways. Preserve only the
    # surveyed centre for the attractions shown in the train view.
    centres={str(i):centre(i) for i in [
        8816101417,8816101418,8816101425,8816101426,8816101455,8816101458,8816101473,
        8816101477,8816101480,8816101483,8816101486,8816101494,8816101533,11217196499,
        355344544,355345360,355345361,355345362,355345363,355345364,355345472,
        230062419,631706787,952516012,952516015,952530239,1025732072] if i in features}
    data=dict(ocean=pack(ocean.exterior,1.21),centres=centres,
              promenade=coordinates(230060363,1017775704,1017775703,1017775705,5677513),
              cyclone=coordinates(376073239,656566282),
              thunderbolt=coordinates(355344498,654800206,654800209,654800208),
              jump=centre(248474742),wheel=centre(4080306783),
              grass=coordinates(1039414049),pitches=[coordinates(i) for i in [
                46588441,902541797,902539676,902539677,902539678]])
    text=json.dumps(data,separators=(',',':'))
    (DATA/'nyc-coney-coast.json').write_text(text+'\n')
    print(len(text),'bytes')


if __name__=='__main__':
    generate()
