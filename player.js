export class Player {
  constructor(T,scene){
    this.group=new T.Group(); this.walkTime=0; this.speed=4.2;
    const body=new T.MeshStandardMaterial({color:0x334f75,roughness:.85}),skin=new T.MeshStandardMaterial({color:0xc88e68}),dark=new T.MeshStandardMaterial({color:0x202b38});
    const torso=new T.Mesh(new T.CapsuleGeometry(.34,.62,4,8),body);torso.position.y=1.15;this.group.add(torso);
    const head=new T.Mesh(new T.SphereGeometry(.23,16,12),skin);head.position.y=1.82;this.group.add(head);
    const hair=new T.Mesh(new T.SphereGeometry(.235,16,8,0,Math.PI*2,0,Math.PI*.52),dark);hair.position.y=1.91;this.group.add(hair);
    this.legs=[];
    for(const x of [-.16,.16]){const leg=new T.Mesh(new T.CapsuleGeometry(.105,.55,3,7),dark);leg.position.set(x,.48,0);this.group.add(leg);this.legs.push(leg);}
    this.group.position.set(0,0,4);scene.add(this.group);
  }
  update(dt,keys){
    const d=new this.group.position.constructor();
    if(keys.forward)d.z-=1;if(keys.back)d.z+=1;if(keys.left)d.x-=1;if(keys.right)d.x+=1;
    const moving=d.lengthSq()>0;
    if(moving){d.normalize();this.group.position.addScaledVector(d,this.speed*dt);this.group.rotation.y=Math.atan2(d.x,d.z);this.walkTime+=dt*9;}
    this.legs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(this.walkTime+i*Math.PI)*.55:0;});
    this.group.position.x=Math.max(-8,Math.min(8,this.group.position.x));
    this.group.position.z=Math.max(-48,Math.min(48,this.group.position.z));
  }
}
