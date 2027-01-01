import { MerchantLink } from "@/components/MerchantLink";
import { CodeBlock } from "./ReadingKit";
import { SectionHeading } from "./LibraryKit";

export function Observatory({ repo }: { repo: string }) {
  return (
    <div className="profileText">
      <section id="bench">
        <SectionHeading>Try the sky map without a receiver</SectionHeading>
        <p>
          Can you tell a passing satellite from a tower down the street? Start
          with the demo. On a Mac, Linux computer or Raspberry Pi with Git and
          Python 3, open a terminal and run this command.
        </p>
        <CodeBlock
          label="Terminal"
          text={`git clone ${repo}.git && cd esp32-space-observatory && python3 observatory/server.py --demo`}
        />
        <p>
          Open <a href="http://127.0.0.1:8080/">the local dashboard</a> on that
          computer. Follow one track across the sky. The signals are synthetic,
          so a busy map here tells you nothing about reception at your window.
        </p>
        <p>
          Compare satellite passes to see how their tracks differ. For a larger
          display, switch to a TV viewing mode. The local drive-test mode lets
          you review reception along a route.
        </p>
        <h3>What gives a satellite away?</h3>
        <p>
          About 360 km overhead, Starlink Direct to Cell satellites send the
          same kind of LTE signal an ordinary phone expects from a tower. As a
          satellite approaches and recedes, its frequency shifts like the pitch
          of a passing siren. This is the Doppler effect.
        </p>
        <p>
          The receiver reads public network announcements called master and
          system information blocks (MIB and SIB). Software compares them with
          predicted orbits and Doppler shifts to identify a likely satellite. It
          can also show local LTE and 5G NR towers, count Bluetooth Low Energy
          advertisements and plot the radio spectrum. It does not read calls,
          messages or private traffic.
        </p>
      </section>
      <section id="hardware">
        <SectionHeading>Build a window station</SectionHeading>
        <p>
          Use a{" "}
          <a href="/products/seeed-studio-xiao-esp32c6">Seeed XIAO ESP32-C6</a>,
          a stick-on antenna with a tiny U.FL snap connector and a USB-C data
          cable. The computer runs the decoder. Windows is now supported. No
          soldering or amplifier is needed. The ESP32-S3 also works, but Crick
          recommends the C6 for satellites.
        </p>
        <p>
          Check for Direct to Cell service first. In the US, T-Mobile uses
          1992.5 MHz and the project recommends a 2.4 GHz sticker antenna. In
          the UK, O2 uses 1807.6 MHz. Choose a wideband LTE antenna covering
          1710 to 1880 MHz for the UK or Europe.
        </p>
      </section>
      <section id="getting-started">
        <SectionHeading>Listen for a local tower first</SectionHeading>
        <ol>
          <li>
            Follow the maker’s{" "}
            <a href={repo + "/blob/main/docs/FIRST_STATION.md"}>
              first station guide
            </a>{" "}
            for installation. Save anything you need on the board first.
            Installation replaces its firmware.
          </li>
          <li>
            Select the external antenna with <code>ANTENNA=1</code>, enter an
            approximate location and leave public sharing off. Logs can reveal
            where you live. Keep the dashboard private because it has no login.
          </li>
          <li>
            Give the C6 a few minutes to calibrate on a local LTE tower. The
            project is receive-only in use. Crick discloses brief calibration
            tones from the closed radio library at startup.
          </li>
          <li>
            If you see towers but no satellites, try another window before
            buying parts. Coated glass can weaken signals. Keep the board out of
            direct sun.
          </li>
        </ol>
      </section>
      <section id="build-pack">
        <SectionHeading>What the radio can hear</SectionHeading>
        <p>
          Florian Euchner and the ESPARGOS team built{" "}
          <a href="/discoveries/espargos--esp-sdr">ESP-SDR</a>. Their{" "}
          <a href="https://github.com/ESPARGOS/esp-sdr">
            software-defined radio
          </a>{" "}
          uses an undocumented debug path to copy pairs of raw measurements (I/Q
          samples) so a computer can reconstruct the signal. This project tunes
          the <a href="/chips/esp32-c6">ESP32-C6</a> from roughly 1.78 to 2.93
          GHz. Starlink home internet near 11 GHz is out of reach, as are GPS,
          weather satellites and FM radio.
        </p>
        <p>
          Keven Crick published his{" "}
          <a href="https://kevencrick.com/p/esp32-space-observatory/">
            writeup
          </a>{" "}
          on December 25, 2026. He reports 4,118 SIB1 messages from 512
          satellites. Two users also reported reception in{" "}
          <a href={repo + "/issues/5"}>issue 5</a> and{" "}
          <a href={repo + "/issues/8"}>issue 8</a>. ShipAtoms has not physically
          tested this young, actively changing project.
        </p>
        <p>
          See the{" "}
          <a href="/platforms/seeed-studio">Seeed Studio XIAO collection</a> for
          other builds. The project uses GPL-3.0 with exceptions listed in{" "}
          <a href={repo + "/blob/main/NOTICE.md"}>NOTICE.md</a>.
        </p>
        <details className="supplement">
          <summary>Optional parts and prices</summary>
          <p>
            On December 30, 2026, the{" "}
            <MerchantLink name="Seeed Studio XIAO ESP32C6" price={5.20} href="https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32C6-p-5884.html">
              Seeed board
            </MerchantLink>{" "}
            was $5.20 and a{" "}
            <MerchantLink name="SparkFun adhesive antenna" price={1.95} href="https://www.sparkfun.com/pcb-antenna-u-fl-2-4ghz.html">
              SparkFun adhesive antenna
            </MerchantLink>{" "}
            was $1.95. That totals $7.15 before shipping and tax from two
            stores, assuming you have the cable and computer. This matches the
            recommended US antenna type. Testing of this exact model is
            undocumented.
          </p>
        </details>
      </section>
    </div>
  );
}
