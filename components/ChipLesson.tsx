import { CodeBlock } from "./ReadingKit";
import { SectionHeading } from "./LibraryKit";
import { Table } from "./Table";

export function ChipLesson({ kit }: { kit: string }) {
  const c3 = kit === "ESP32-C3-DevKitM-1";
  const target = c3 ? "esp32c3" : "esp32c6";
  const setup =
    "https://docs.espressif.com/projects/esp-idf/en/v5.4.1/" +
    target +
    "/get-started/linux-macos-setup.html";
  return (
    <>
      <SectionHeading id="build">First build on the {kit}</SectionHeading>
      <p>
        Use a spare{" "}
        <a
          href={
            "https://docs.espressif.com/projects/espressif-esp-dev-kits/en/latest/" +
            target +
            "/" +
            kit.toLowerCase() +
            "/user_guide.html"
          }
        >
          {kit}
        </a>{" "}
        and a USB data cable. Leave external wiring off. This exercise replaces
        the installed application. Save anything you need first.
      </p>
      <p>
        Install the prerequisites for your system in{" "}
        <a href={setup}>Espressif’s Linux and macOS guide</a>. In a fresh
        terminal with an unused ~/esp workspace, install ESP-IDF and copy its
        Hello World example. The target selects the chip family.
      </p>
      <CodeBlock
        label="Linux or macOS · ESP-IDF 5.4.1"
        text={`mkdir -p ~/esp
cd ~/esp
git clone -b v5.4.1 --recursive https://github.com/espressif/esp-idf.git
cd ~/esp/esp-idf
./install.sh ${target}
. ./export.sh
cd ~/esp
cp -r "$IDF_PATH/examples/get-started/hello_world" .
cd hello_world
idf.py set-target ${target}
idf.py build`}
      />
      <p>
        Compare the serial ports with the board disconnected and connected.
        Replace PORT below with the new device path. Flash, then watch for
        “Hello world!” and a restart countdown. Exit with Ctrl+].
      </p>
      <CodeBlock
        label="Flash and verify"
        text={"idf.py -p PORT flash\nidf.py -p PORT monitor"}
      />
      <p>
        If no port appears, try a known data cable and check the USB driver in
        the board guide. If the port is busy, close other monitors. A target
        mismatch means you should recheck the module marking before rebuilding.
      </p>
      <SectionHeading id="radios">
        Which radio does the project need?
      </SectionHeading>
      <Table
        stackOnMobile
        id="radio-options"
        headers={["Chip", "2.4 GHz radios", "First experiment"]}
        rows={[
          [
            "ESP32-C3",
            "Wi-Fi b/g/n and Bluetooth LE",
            "Wake, read a sensor and report once",
          ],
          [
            "ESP32-C6",
            "Wi-Fi 6, Bluetooth LE and 802.15.4",
            "Choose a Wi-Fi, Thread or Zigbee endpoint",
          ],
        ]}
      />
      <p>
        Compare the Espressif{" "}
        <a href="https://www.espressif.com/sites/default/files/documentation/esp32-c3_datasheet_en.pdf">
          C3 datasheet
        </a>{" "}
        and{" "}
        <a href="https://www.espressif.com/sites/default/files/documentation/esp32-c6_datasheet_en.pdf">
          C6 datasheet
        </a>
        . Browse{" "}
        <a href={c3 ? "/chips/esp32-c6" : "/chips/esp32-c3"}>
          {c3 ? "C6 smart home projects" : "compact C3 builds"}
        </a>
        .
      </p>
      {c3 ? (
        <>
          <p>
            For a battery logger, prove the sensor works while awake. Then
            configure a timer wakeup, finish the transmission and shut down
            wireless services before entering{" "}
            <a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/system/sleep_modes.html">
              deep sleep
            </a>
            . Log the wake cause on startup. If the second reading never comes,
            test the timer alone before adding a button.
          </p>
          <p>
            Compare energy over the whole reporting interval. A long Wi-Fi
            reconnect can outweigh savings during sleep. For nearby readings,
            try Bluetooth Low Energy (BLE) advertising and check that the
            receiver sees each update.
          </p>
        </>
      ) : (
        <>
          <p>
            Pick the network before flashing. For a first light, check whether
            the example uses Wi-Fi or Thread. In{" "}
            <a href="https://www.home-assistant.io/integrations/matter/">
              Home Assistant’s Matter setup
            </a>
            , a Thread border router connects the Thread mesh to your local
            network. If pairing stalls, check the phone’s Thread credentials and
            local IPv6 connectivity.
          </p>
          <p>
            For Zigbee firmware, use a coordinator supported by{" "}
            <a href="https://www.home-assistant.io/integrations/zha/">
              Zigbee Home Automation (ZHA)
            </a>{" "}
            and open pairing there. A Matter setup code belongs in the Matter
            flow. A working serial demo proves the board boots, but says nothing
            about network membership.
          </p>
        </>
      )}
    </>
  );
}
