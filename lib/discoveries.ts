import records from "@/data/discoveries.json";

const submodules = new Map([
  ["alphafox02/nomodem-relay/nomodem", "https://github.com/alphafox02/NoModem"],
  ["open-sdr/openwifi/buildroot", "https://gitlab.com/buildroot.org/buildroot"],
  ["open-sdr/openwifi/adi-linux", "https://github.com/analogdevicesinc/linux"],
  ["open-sdr/openwifi/adi-linux-64", "https://github.com/analogdevicesinc/linux"],
  ["NVIDIA-ISAAC-ROS/isaac_ros_visual_slam/cuvslam", "https://github.com/nvidia-isaac/cuVSLAM"],
]);

export function repositoryEntryUrl(repo: string, entry: string) {
  return submodules.get(repo + "/" + entry) ??
    "https://github.com/" + repo + "/tree/HEAD/" + encodeURIComponent(entry);
}

export const discoveries = records;
export const discoveryPath = "/collections/x-hardware-discoveries";
export const guides = records.filter((r) => r.href.startsWith("/discoveries/"));
export const discoveryPages = guides.map((r) => ({
  href: r.href,
  name: r.name!,
  summary: r.summary!,
  section: "projects",
}));
