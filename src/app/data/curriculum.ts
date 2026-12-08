import {DevOpsModule, Lesson} from '../models/devops.model';
import {CURRICULUM_PART_1} from './curriculum-part1';
import {CURRICULUM_PART_2} from './curriculum-part2';
import {
  MODULE_01_EXTRA,
  MODULE_02_EXTRA,
  MODULE_03_EXTRA,
  MODULE_04_EXTRA,
} from './curriculum-opt-part1';
import {
  MODULE_05_EXTRA,
  MODULE_06_EXTRA,
  MODULE_07_EXTRA,
} from './curriculum-opt-part2';
import {MODULE_08_EXTRA, MODULE_09_EXTRA} from './curriculum-opt-part3';
import {MODULE_AWS_DEVOPS} from './curriculum-aws';
import {MODULE_AZURE_DEVOPS} from './curriculum-azure';

const EXTRA_BY_MODULE: Record<string, Lesson[]> = {
  'linux-networking': MODULE_01_EXTRA,
  'git-artifacts': MODULE_02_EXTRA,
  'docker-containers': MODULE_03_EXTRA,
  'cicd-pipelines': MODULE_04_EXTRA,
  'kubernetes-gitops': MODULE_05_EXTRA,
  'iac-terraform-ansible': MODULE_06_EXTRA,
  'cloud-architecture': MODULE_07_EXTRA,
  'observability-sre': MODULE_08_EXTRA,
  'devsecops-hardening': MODULE_09_EXTRA,
};

export const DEVOPS_MODULES: DevOpsModule[] = [
  ...CURRICULUM_PART_1,
  ...CURRICULUM_PART_2,
  MODULE_AWS_DEVOPS,
  MODULE_AZURE_DEVOPS,
].map((mod) => ({
  ...mod,
  lessons: [...mod.lessons, ...(EXTRA_BY_MODULE[mod.id] ?? [])],
}));

export const ALL_LESSONS: Lesson[] = DEVOPS_MODULES.flatMap((m) => m.lessons);

