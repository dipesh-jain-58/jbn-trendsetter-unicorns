import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,TorusGeometry,SphereGeometry,MeshStandardMaterial,DirectionalLight,HemisphereLight} from 'three'
function hero(){
 const host=document.querySelector('.art'),canvas=host.querySelector('canvas')
 if(!matchMedia('(prefers-reduced-motion:no-preference)').matches)return
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return
 const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new Scene(),camera=new PerspectiveCamera(36,1,.1,30)
 camera.position.z=9
 const group=new Group()
 scene.add(group,new HemisphereLight(0xffffff,0x22458d,2))
 const key=new DirectionalLight(0xffffff,3.4)
 key.position.set(-3,5,4);scene.add(key)
 const material=color=>new MeshStandardMaterial({color,metalness:.26,roughness:.26})
 const pearl=new SphereGeometry(1,24,16)
 const orbits=[]
 for(const [i,radius] of [2.01,2.25,2.52].entries()){
  const plane=new Group()
  plane.rotation.set([.34,-.46,.55][i],[.25,.32,-.24][i],i)
  const ring=new Mesh(new TorusGeometry(radius,i===0?.026:.009,8,160),material([0xce303f,0x20a8d3,0x20a8d3][i]))
  plane.add(ring);group.add(plane)
  for(let j=0;j<4;j++){
   const dot=new Mesh(pearl,material([0x20a8d3,0xce303f,0xffffff][(i+j)%3]))
   dot.scale.setScalar([.088,.052,.115,.067][j])
   const angle=j*Math.PI/2+i*.35
   dot.position.set(radius*Math.cos(angle),radius*Math.sin(angle),0)
   ring.add(dot)
  }
  orbits.push(ring)
 }
 let visible=false,frame=0,start=0
 const paint=()=>renderer.render(scene,camera)
 new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);paint()}).observe(canvas)
 const tick=t=>{
  if(!visible)return
  if(t-start>32){
   orbits.forEach((ring,i)=>ring.rotation.z=t*.00006*(i===1?-1:1))
   paint();start=t
  }
  frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(frame);if(visible)frame=requestAnimationFrame(tick)}).observe(host)
 host.classList.add('webgl')
 const move=(x,y)=>gsap.to(group.rotation,{x,y,duration:.8,overwrite:true,ease:'power2.out'})
 host.onpointermove=e=>{
  if(e.pointerType!=='mouse')return
  const rect=host.getBoundingClientRect()
  move(((e.clientY-rect.top)/rect.height-.5)*.6,((e.clientX-rect.left)/rect.width-.5)*.65)
 }
 host.onpointerleave=()=>move(0,0)
 gsap.to(group.rotation,{z:.55,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.6}})
}
hero()
