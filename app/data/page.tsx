import { PillarBacklink } from "@/components/PillarBacklink";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import {
  CardGrid,
  Specs,
  Panel,
  SectionHeading,
} from "@/components/LibraryKit";
import { base, pageInfo } from "@/lib";
import { fields, files, rows, verified } from "@/lib/public-catalog";
import { projects } from "@/lib/catalog";
import { Schema } from "@/components/Schema";
export const metadata = pageInfo("/data");
const license = "https://creativecommons.org/licenses/by/4.0/";
export default function DataWithGuide() {
  return (
    <>
      <Data />
      <PillarBacklink path="/data" />
    </>
  );
}

function Data() {
  return (
    <div className="study study-page">
      <Schema
        path="/data"
        objects={[
          {
            "@type": "ItemList",
            itemListElement: files.map(({ file }) => ({ name: file, url: base + "/data/" + file })),
          },
          {
            "@type": "Dataset",
            name: "ShipAtoms verified hardware catalog",
            description: metadata.description,
            url: base + "/data",
            license,
            dateModified: verified,
            creator: { "@id": base + "/#org" },
            distribution: files.map((f) => ({
              "@type": "DataDownload",
              encodingFormat: f.type,
              contentUrl: base + "/data/" + f.file,
            })),
          },
        ]}
      />
      <Breadcrumb>Data</Breadcrumb>
      <PageHero details={<small>Catalog snapshot / {verified}</small>}
        art="devices-alt"
        summary={
          <>
            {" "}
            {rows.length} of {projects.length} projects have matching public
            repository revisions and original ShipAtoms profiles. For{" "}
            {rows.filter((r) => r.designChecked).length} of those projects we
            also checked a license file and a design file at that revision. “Not
            stated” gives no permission to reuse a project.{" "}
          </>
        }
      >
        Hardware catalog data
      </PageHero>
      <p>
        Download <a href="/products">products</a> and{" "}
        <a href="/software">software</a> separately. Photo rights remain with
        their owners. Check each repository license before reuse.
      </p>
      <SectionHeading>Download catalog and research files</SectionHeading>
      <CardGrid
        items={files.map((f) => ({
          title:
            f.file.split(".")[0] +
            " " +
            f.file.split(".")[1].toUpperCase() +
            " ↓",
          meta: f.count + " records · UTF-8",
          href: "/data/" + f.file,
          download: true,
          description: (
            <>
              <small>SHA-256</small>
              <code>{f.sha}</code>
            </>
          ),
        }))}
      />
      <section>
        <SectionHeading>Schema</SectionHeading>
        <p>
          The JSON array and CSV with a header row contain the same catalog
          fields. Use the repository and revision together to identify a record.
        </p>
        <Specs rows={Object.entries(fields)} />
        <h2 className="mt-8">Research metadata</h2>
        <p>
          Each entry includes title, authors, arXiv date, paper URL, kind,
          topic, summary, code and dataset links, paperLicense, codeLicense,
          dataLicense, verification date (verified) and ShipAtoms URL (entry).
          Authors and chips are arrays in JSON and separated by vertical bars in
          CSV. Other values are strings. Blank fields mean we have no verified
          value.
        </p>
      </section>
      <Panel art="blog" title="Reuse and citation">
        <p>
          <a href={license}>CC BY 4.0</a> applies to ShipAtoms’ original
          selection, arrangement and descriptions. Credit ShipAtoms, link to
          this page and the license, and indicate changes. Third-party code,
          designs, README text, images and logos are excluded. Follow the
          upstream license links and check individual hardware terms.
        </p>
        <p>
          ShipAtoms. Verified hardware catalog, {verified} edition. {base}/data.
          CC BY 4.0.
        </p>
      </Panel>
    </div>
  );
}
