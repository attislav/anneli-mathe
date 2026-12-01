import {activeProfileId, addArcadeSeconds, readSave} from "./state";

/** Zeit zwischen zwei Abrechnungen, auch wenn ein Hintergrund-Tab Timer verzögert. */
export class ArcadeClock {
  private accountedSeconds=0;
  private activeMilliseconds=0;
  private since:number|null;
  constructor(private readonly owner:string,started=Date.now()) {
    this.since=started;
  }
  pause(now=Date.now(),roundUp=true) {
    if(this.since!==null){
      this.activeMilliseconds+=Math.max(0,now-this.since);
      this.since=null;
    }
    return this.sync(now,roundUp);
  }
  resume(now=Date.now()) {
    if(this.since===null)this.since=now;
  }
  sync(now=Date.now(),roundUp=false):boolean {
    if(activeProfileId()!==this.owner)return false;
    const save=readSave();
    const available=Math.max(0,save.settings.arcadeMinutes*60-save.today.arcadeSeconds);
    const elapsed=(this.activeMilliseconds+(this.since===null?0:Math.max(0,now-this.since)))/1000;
    const total=roundUp?Math.ceil(elapsed):Math.floor(elapsed);
    const due=Math.max(0,total-this.accountedSeconds);
    const charge=Math.min(available,due);
    if(charge>0){this.accountedSeconds+=charge;addArcadeSeconds(charge);}
    return available<=due;
  }
}
