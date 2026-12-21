import {Component,computed,inject,input,output,signal,DestroyRef} from '@angular/core';
import {Jobs,active,relative} from '../jobs';

@Component({
 selector:'app-recent',
 templateUrl:'./recent.html',
 styleUrl:'./recent.scss',
})
export class Recent {
 readonly path=input.required<string>();
 readonly open=output<{event:MouseEvent,path:string}>();
 protected readonly jobs=inject(Jobs);
 protected readonly relative=relative;
 protected readonly now=signal(Date.now());
 protected readonly groups=computed(()=>[
  {name:'In progress',rows:this.jobs.rows().filter(active)},
  {name:'Earlier',rows:this.jobs.rows().filter(job=>!active(job))}
 ]);
 constructor(){
  const timer=setInterval(()=>this.now.set(Date.now()),60000);
  inject(DestroyRef).onDestroy(()=>clearInterval(timer));
  if(this.jobs.state()==='idle')void this.jobs.refresh();
 }
}
