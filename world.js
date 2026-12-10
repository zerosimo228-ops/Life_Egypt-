export function buildWorld(T,scene){
  scene.background=new T.Color(0x9fc6d4);scene.fog=new T.Fog(0x9fc6d4,35,115);
  scene.add(new T.HemisphereLight(0xeaf5ff,0x8b765b,1.8));
  const sun=new T.DirectionalLight(0xffe2b5,2);sun.position.set(-20,35,15);sun.castShadow=true;scene.add(sun);
  const mat=(c,r=1)=>new T.MeshStandardMaterial({color:c,roughness:r});
  const ground=new T.Mesh(new T.PlaneGeometry(130,130),mat(0xb8ad91));ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;scene.add(ground);
  const road=new T.Mesh(new T.PlaneGeometry(18,110),mat(0x343a40));road.rotation.x=-Math.PI/2;road.position.y=0;scene.add(road);
  for(const x of [-10,10]){const w=new T.Mesh(new T.PlaneGeometry(2,110),mat(0xd4c7aa));w.rotation.x=-Math.PI/2;w.position.set(x,.01,0);scene.add(w);}
  const stripe=mat(0xf1e6b9);for(let z=-48;z<52;z+=8){const l=new T.Mesh(new T.PlaneGeometry(.14,3),stripe);l.rotation.x=-Math.PI/2;l.position.set(0,.02,z);scene.add(l);}
  const colors=[0xd8b89a,0xc5c0b2,0xd0a58c,0xb7c1bb,0xe0c8a5,0xb6a7a0];
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const w=5.5+(i%3)*.7,h=6+(i%4)*2.1,depth=5.5,z=-44+i*12;
    const b=new T.Mesh(new T.BoxGeometry(w,h,depth),mat(colors[(i+(side===1?2:0))%colors.length]));b.position.set(side*14,h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);
    const sign=new T.Mesh(new T.BoxGeometry(w*.72,.55,.22),mat([0x397c82,0x9a6849,0x526d9b][i%3]));sign.position.set(side*14,1,z+depth/2+.14);scene.add(sign);
    for(let y=1.8;y<h-1;y+=2.1)for(let x=-w/2+1;x<w/2-.5;x+=1.7){const win=new T.Mesh(new T.BoxGeometry(.75,.9,.06),mat(0x55717b,.4));win.position.set(side*14+x,y,z+depth/2+.04);scene.add(win);}
  }
  for(let i=0;i<5;i++)for(const x of [-7.1,7.1]){
    const car=new T.Group(),shell=new T.Mesh(new T.BoxGeometry(2.1,.75,3.6),mat([0x7f3030,0xd5d7d7,0x344c70,0xb49a52,0x526e55][i]));shell.position.y=.65;car.add(shell);
    const cabin=new T.Mesh(new T.BoxGeometry(1.55,.65,1.65),mat(0x526b77,.4));cabin.position.set(0,1.25,-.1);car.add(cabin);car.position.set(x,0,-32+i*15);scene.add(car);
  }
  const poleMat=mat(0x34383b);for(let z=-40;z<48;z+=15)for(const side of [-1,1]){
    const pole=new T.Mesh(new T.CylinderGeometry(.07,.1,5,8),poleMat);pole.position.set(side*11,2.5,z);scene.add(pole);
    const arm=new T.Mesh(new T.BoxGeometry(.9,.08,.08),poleMat);arm.position.set(side*10.6,4.8,z);scene.add(arm);
    const bulb=new T.Mesh(new T.SphereGeometry(.16,8,8),new T.MeshBasicMaterial({color:0xffedb1}));bulb.position.set(side*10.2,4.7,z);scene.add(bulb);
  }
  return {sun};
}
