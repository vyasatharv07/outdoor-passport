import sources from '../../public/demo/half-dome/photos/sources.json';
import type { Dataset } from '../domain';
import { project } from '../geography/coordinates';
import { photoFilmTime, photoSnapOptions } from '../geography/snapPhoto';

export function demoPhotos(data: Dataset) {
  return sources.map(source => {
    const landmark = data.landmarks.find(l => l.id === source.id);
    if (!landmark) throw new Error('Missing demonstration landmark: ' + source.id);
    const placement = photoSnapOptions(data.route.points, project(landmark.coordinates))[0];
    return { ...source, name: source.title, placement,
      filmTime: photoFilmTime(placement.distance, data.route.points.at(-1)!.distance),
      illustrative: true as const };
  });
}
export type DemoPhoto = ReturnType<typeof demoPhotos>[number];
