import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

const NAV_ITEMS = ["mood", "cravings", "vibes", "genres", "faves"]

/**
 * The whole app dressed as Cher's wardrobe computer: a beige CRT bezel, a
 * leopard-print screen, a blue title bar up top and a decorative nav strip
 * along the bottom. Feature panels stack inside on the leopard background.
 */
export function WardrobeFrame({ children }: { children: ReactNode }) {
	return (
		<div className="flex min-h-screen w-full items-center justify-center p-3 sm:p-6">
			<div className="crt-bezel w-full max-w-3xl">
				<div className="crt-screen leopard font-pixel">
					<header className="title-bar flex items-center justify-between px-3 py-2 text-base">
						<span className="tracking-widest">As if!</span>
						<span className="bevel-out px-2 py-0.5 text-[0.7rem] tracking-wider">
							fall films
						</span>
					</header>

					<div className="flex flex-col gap-3 p-3 sm:p-4">{children}</div>

					<nav
						aria-hidden="true"
						className="title-bar flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-[0.7rem]"
					>
						{NAV_ITEMS.map((item) => (
							<span key={item}>{item}</span>
						))}
						<span className="bevel-out ml-auto px-2 py-0.5 tracking-wider">
							more
						</span>
					</nav>
				</div>
			</div>
		</div>
	)
}

/** A white inset panel with an optional blue title bar – the wardrobe "frame". */
export function ScreenPanel({
	title,
	children,
	className,
}: {
	title?: string
	children: ReactNode
	className?: string
}) {
	return (
		<section className={cn("bevel-in", className)}>
			{title ? (
				<h2 className="title-bar px-2.5 py-1 text-sm">{title}</h2>
			) : null}
			<div className="p-3 sm:p-4">{children}</div>
		</section>
	)
}
