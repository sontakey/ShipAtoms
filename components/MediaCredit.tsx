// A related device is evidence of compatibility, not a photograph of a build.
export function MediaCredit({ href, src }: { href: string; src?: string }) {
  if (
    !src?.match(/^\/(products|platform-photos)\//) ||
    !/^\/(projects|software)\//.test(href)
  )
    return null;
  return <small className="media-credit">Compatible hardware</small>;
}
