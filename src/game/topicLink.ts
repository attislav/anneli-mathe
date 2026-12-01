import { LAB_TOPIC_IDS, type LabTopic } from "./schoolSelection";

export function topicFromLink(value: string | null): LabTopic | undefined {
  return LAB_TOPIC_IDS.find(topic => topic === value);
}

export function topicHref(topic: LabTopic) {
  return "/labor/thema/?t=" + encodeURIComponent(topic);
}
