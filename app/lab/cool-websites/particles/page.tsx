'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

/**
 * 粒子星空效果
 * 基于 Three.js 的3D粒子星空，完全按照星尘.html实现
 */
export default function ParticlesPage() {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!containerRef.current) return

        const container = containerRef.current // 保存 ref 到局部变量

        // 创建场景
        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x160016)

        // 创建相机
        const camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            1,
            1000
        )
        camera.position.set(0, 4, 21)

        // 创建渲染器
        const renderer = new THREE.WebGLRenderer()
        renderer.setSize(window.innerWidth, window.innerHeight)
        container.appendChild(renderer.domElement)

        // 创建控制器
        const controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.enablePan = false

        // 全局uniform
        const gu = {
            time: { value: 0 }
        }

        // 创建点的大小和移动数组
        const sizes: number[] = []
        const shift: number[] = []

        const pushShift = () => {
            shift.push(
                Math.random() * Math.PI,
                Math.random() * Math.PI * 2,
                (Math.random() * 0.9 + 0.1) * Math.PI * 0.1,
                Math.random() * 0.9 + 0.1
            )
        }

        // 创建点的顶点数组（中间的球体）
        const pts = new Array(50000).fill(null).map(() => {
            sizes.push(Math.random() * 1.5 + 0.5)
            pushShift()
            return new THREE.Vector3()
                .randomDirection()
                .multiplyScalar(Math.random() * 0.5 + 9.5)
        })

        // 添加更多的点（旁边围绕的）
        for (let i = 0; i < 100000; i++) {
            const r = 10, R = 40
            const rand = Math.pow(Math.random(), 1.5)
            const radius = Math.sqrt(R * R * rand + (1 - rand) * r * r)
            pts.push(
                new THREE.Vector3().setFromCylindricalCoords(
                    radius,
                    Math.random() * 2 * Math.PI,
                    (Math.random() - 0.5) * 2
                )
            )
            sizes.push(Math.random() * 1.5 + 0.5)
            pushShift()
        }

        // 创建几何体
        const g = new THREE.BufferGeometry().setFromPoints(pts)
        g.setAttribute('sizes', new THREE.Float32BufferAttribute(sizes, 1))
        g.setAttribute('shift', new THREE.Float32BufferAttribute(shift, 4))

        // 创建点材质
        const m = new THREE.PointsMaterial({
            size: 0.125,
            transparent: true,
            depthTest: false,
            blending: THREE.AdditiveBlending,
            // @ts-expect-error: 扩展THREE.PointsMaterial实现自定义shader
            onBeforeCompile: (shader: any) => {
                // 为shader添加time uniform，便于动画
                shader.uniforms.time = gu.time
                shader.vertexShader = `
                    uniform float time;
                    attribute float sizes;
                    attribute vec4 shift;
                    varying vec3 vColor;
                    ${shader.vertexShader}
                `
                    .replace(
                        `gl_PointSize = size;`,
                        `gl_PointSize = size * sizes;`
                    )
                    .replace(
                        `#include <color_vertex>`,
                        `#include <color_vertex>
                        float d = length(abs(position)/vec3(40.,10.,40));
                        d=clamp(d,0.,1.);
                        vColor = mix(vec3(227.,155.,0.),vec3(100.,50.,255.),d)/255.;`
                    )
                    .replace(
                        `#include <begin_vertex>`,
                        `#include <begin_vertex>
                        float t = time;
                        float moveT = mod(shift.x + shift.z * t,PI2);
                        float moveS = mod(shift.y + shift.z * t,PI2);
                        transformed += vec3(cos(moveS) * sin(moveT),cos(moveT),sin(moveS)*sin(moveT)) * shift.w;
                        `
                    )

                shader.fragmentShader = `
                    varying vec3 vColor;
                    ${shader.fragmentShader}
                `
                    .replace(
                        `#include <clipping_planes_fragment>`,
                        `#include <clipping_planes_fragment>
                        float d = length(gl_PointCoord.xy - 0.5);
                        `
                    )
                    .replace(
                        `vec4 diffuseColor = vec4( diffuse, opacity );`,
                        `vec4 diffuseColor = vec4( vColor, smoothstep(0.5, 0.1, d));`
                    )
            }
        })

        // 创建点云
        const p = new THREE.Points(g, m)
        p.rotation.order = 'ZYX'
        p.rotation.z = 0.2
        scene.add(p)

        // 时钟
        const clock = new THREE.Clock()

        // 渲染循环 - 使用 setAnimationLoop
        renderer.setAnimationLoop(() => {
            controls.update()
            const t = clock.getElapsedTime() * 0.5
            gu.time.value = t * Math.PI
            p.rotation.y = t * 0.05
            renderer.render(scene, camera)
        })

        // 窗口大小调整
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight
            camera.updateProjectionMatrix()
            renderer.setSize(window.innerWidth, window.innerHeight)
        }
        window.addEventListener('resize', handleResize)

        // 清理
        return () => {
            window.removeEventListener('resize', handleResize)
            renderer.setAnimationLoop(null)
            
            if (container && renderer.domElement) {
                container.removeChild(renderer.domElement)
            }
            
            renderer.dispose()
            g.dispose()
            m.dispose()
            controls.dispose()
        }
    }, [])

    return (
        <div className="relative w-full h-screen overflow-hidden bg-black">
            {/* 返回按钮 */}
            <div className="absolute top-8 left-8 z-20">
                <Link href="/lab/cool-websites">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm text-white rounded-lg border border-gray-700 hover:border-purple-500 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>返回</span>
                    </motion.button>
                </Link>
            </div>

            {/* 标题 */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold text-white text-center"
                >
                    粒子星空
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400 text-center mt-2"
                >
                    拖动旋转，滚轮缩放
                </motion.p>
            </div>

            {/* Three.js 容器 */}
            <div ref={containerRef} className="w-full h-full" />
        </div>
    )
}
