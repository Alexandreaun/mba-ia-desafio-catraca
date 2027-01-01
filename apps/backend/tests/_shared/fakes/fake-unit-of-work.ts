import type { UnitOfWork } from "@/domain/_shared/unit-of-work";

/** Runs the work directly and counts calls, so specs can assert a flow was transactional. */
export class FakeUnitOfWork implements UnitOfWork {
  runs = 0;

  run<T>(work: () => Promise<T>): Promise<T> {
    this.runs += 1;
    return work();
  }
}
