import { SectionHeading } from "./LibraryKit";

const files = "https://open-earable.teco.edu/assets/blob/OpenEarable-";
const github = "https://github.com/OpenEarable/";

export function OpenEarable() {
  return (
    <div className="profileText">
      <section id="bench">
        <SectionHeading>Three ways to pick up sound</SectionHeading>
        <p>
          Look at the <a href="https://open-earable.teco.edu/">OpenEarable</a>{" "}
          exploded view. One Knowles SPH0641LU4H-1 microphone faces the ear
          canal and another faces out. A third sensor picks up vibrations
          through bone. It’s a Bosch BMA580 three-axis accelerometer working as
          a microphone.
        </p>
        <p>
          Tobias Roeddiger led the design at TECO, Karlsruhe Institute of
          Technology (KIT). The revision 2.0 parts list groups several other
          jobs inside each earphone.
        </p>
        <ul>
          <li>
            The Raytac MDBT53 module contains a Nordic nRF5340. The Analog
            Devices ADAU1860 handles audio conversion and digital signal
            processing.
          </li>
          <li>
            A Bosch BMX160 tracks motion on nine axes. A separate Bosch BMP388
            measures ear-canal pressure.
          </li>
          <li>
            The MAXM86161 uses green, red and infrared light to sense changes in
            blood volume with each pulse (PPG). A Melexis MLX90632 measures skin
            temperature optically.
          </li>
          <li>
            The earphone also has a speaker, an RGB light, a button, microSD
            storage and USB-C.
          </li>
        </ul>
        <p id="version-one">
          Studying the earlier hardware?{" "}
          <a href="https://open-earable.teco.edu/openearable-v1.3.html">
            Version 1.3
          </a>{" "}
          uses an nRF52840 and Arduino firmware. The project page states MIT, as
          does the <a href={github + "open-earable"}>version 1 firmware</a>.
        </p>
      </section>
      <section id="requirements">
        <SectionHeading>What can you reuse?</SectionHeading>
        <p>
          The{" "}
          <a href="https://doi.org/10.1145/3712069">
            2025 OpenEarable 2.0 paper
          </a>{" "}
          describes the circuit boards, mechanical designs, firmware and
          software as MIT licensed. The design downloads contain no license
          file. The paper is the source for the hardware terms.
        </p>
        <p>
          The <a href={github + "open-earable-2"}>Zephyr firmware</a> uses
          Nordic’s nRF Connect SDK and is source-available under mixed terms.
          The{" "}
          <a href={github + "open-earable-2/blob/HEAD/LICENSE"}>
            Packetcraft/Nordic audio license
          </a>{" "}
          limits use to Nordic nRF53 chips and prohibits reverse engineering.
          Most source headers use Nordic 5-Clause terms. Some use Apache-2.0 or
          MIT.
        </p>
        <p>
          The <a href={github + "app"}>app</a>,{" "}
          <a href={github + "open_earable_flutter"}>Flutter library</a> and{" "}
          <a href={github + "open-earable-python"}>Python parser</a> are MIT
          licensed.
        </p>
      </section>
      <section id="setup">
        <SectionHeading>Study task · Which motion sensor fits?</SectionHeading>
        <ol>
          <li>
            Download the{" "}
            <a href={files + "PCB-main-2.0.zip"}>main board archive</a>. Open
            the schematic PDF, check the REV 2.0 title block and find the MDBT53
            module and ADAU1860.
          </li>
          <li>
            Find the BMX160 in the bill of materials. Compare it with the 2.1.0
            revision note below. How many chips now do that job?
          </li>
        </ol>
        <p>
          The project homepage calls the kit 2.0.1. The shop lists 2.1.0, which
          replaces the BMX160 with two chips, a BMI160 and a BMM150. It uses a
          Grepow GRP1454M1 coin cell, keeps the 2.0.1 Crystal Shield back lid
          and requires firmware{" "}
          <a href={github + "open-earable-2/releases/tag/v2.3.5"}>2.3.5</a> or
          newer.
        </p>
      </section>
      <section id="build-pack">
        <SectionHeading>Build and record</SectionHeading>
        <p>
          The main and <a href={files + "PCB-flex-2.0.zip"}>flex board</a>{" "}
          archives include EasyEDA Pro source, schematic and layout PDFs, and
          parts lists. The{" "}
          <a href={files + "Enclosure-2.0.zip"}>enclosure archive</a> includes
          STL models and 2.0.1 STEP files.
        </p>
        <p>
          The{" "}
          <a href="https://publikationen.bibliothek.kit.edu/1000180676/159683121">
            authors
          </a>{" "}
          say JLCPCB can make both boards and advise against hand soldering. To
          program a blank board, use a J-Link debugger to flash the bootloader
          and firmware. The{" "}
          <a href={files + "PCB-debugging-1.0.zip"}>debug breakout design</a> is
          available separately.
        </p>
        <p>
          Read sensor data over Bluetooth or record to a microSD card formatted
          as exFAT. LE Audio playback requires an Android phone with LE Audio
          support. There is no IP rating. The kit is for non-medical use only.
        </p>
        <p>
          Treat the project’s list of potential uses as research ideas. The
          linked studies used similar sensors on other devices, so their results
          do not establish what this earphone can measure.
        </p>
        <details className="supplement">
          <summary>Getting a pre-flashed pair</summary>
          <p>
            On 30 December 2026 the{" "}
            <a href="https://shop.openearable.com/products/openearable-2-starter-bundle">
              shop
            </a>{" "}
            listed a left and right pair in stock for EUR 2,348. TOBI
            Technologies UG manufactures and sells the kits for developers and
            researchers. The shop says the company is unaffiliated with KIT.
          </p>
        </details>
      </section>
    </div>
  );
}
