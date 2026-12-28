// A related device is evidence of compatibility, not a photograph of a build.
export function MediaCredit({ href, src }: { href: string; src?: string }) {
  if (
    !src?.match(/^\/(products|platform-photos)\//) ||
    href === "https://github.com/pollen-robotics/reachy_mini" ||
    !/^(\/(projects|software)\/|https:\/\/github\.com\/)/.test(href)
  )
    return null;
  return <small className="media-credit">Compatible hardware</small>;
}
