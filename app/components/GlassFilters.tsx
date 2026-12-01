/**
 * 玻璃折射用的 SVG 滤镜定义(全局挂一份)。
 *
 * backdrop-filter 引用 SVG 滤镜时,滤镜的 SourceGraphic 就是元素背后的画面,
 * 所以不需要自己持有背景像素。这里用低频湍流做位移图,只给极小的 scale,
 * 让轮廓附近产生"液态"的轻微扰动,而不是把整块玻璃搅成毛玻璃。
 *
 * 只有导航栏和 ProfileCard 会用到它(见 .glass-refract)。
 */
export default function GlassFilters() {
    return (
        <svg
            aria-hidden="true"
            focusable="false"
            width="0"
            height="0"
            style={{ position: 'absolute', pointerEvents: 'none' }}
        >
            <defs>
                <filter
                    id="glass-refract"
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                >
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.009 0.017"
                        numOctaves={2}
                        seed={11}
                        result="noise"
                    />
                    <feGaussianBlur in="noise" stdDeviation={1.4} result="softNoise" />
                    <feDisplacementMap
                        in="SourceGraphic"
                        in2="softNoise"
                        scale={7}
                        xChannelSelector="R"
                        yChannelSelector="G"
                    />
                </filter>
            </defs>
        </svg>
    )
}
