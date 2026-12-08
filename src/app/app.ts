import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AcademyStore} from './services/academy-store';
import {LessonWorkspace} from './components/lesson-workspace';
import {IncidentSimulator} from './components/incident-simulator';
import {InterviewPrep} from './components/interview-prep';
import {WorkspaceView} from './models/devops.model';

@Component({
  selector: 'app-root',
  imports: [MatIconModule, LessonWorkspace, IncidentSimulator, InterviewPrep],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly store = inject(AcademyStore);

  setView(view: WorkspaceView): void {
    this.store.activeView.set(view);
  }

  onPrimaryAction(): void {
    if (this.store.activeView() === 'incidents') {
      this.store.activeView.set('curriculum');
    } else {
      this.store.activeView.set('incidents');
    }
  }
}
