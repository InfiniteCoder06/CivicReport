import { NextRequest, NextResponse } from 'next/server';
import { PinataSDK } from "pinata-web3";

export async function GET(request: NextRequest) {
    try {
        const pinata = new PinataSDK({
            pinataJwt: process.env.PINATA_JWT!,
            pinataGateway: "orange-accurate-fowl-340.mypinata.cloud",
        });

        const filesList = await pinata.listFiles();

        const issueMetadata = [];

        for (const file of filesList) {
            try {
                const response = await fetch(`https://orange-accurate-fowl-340.mypinata.cloud/ipfs/${file.ipfs_pin_hash}`);
                const data = await response.json();

                if (data.location && data.description && data.reporter && data.imageHash) {
                    issueMetadata.push({
                        cid: file.ipfs_pin_hash,
                        ...data,
                        uploadedAt: file.date_pinned,
                    });
                }
            } catch (err) {
                continue;
            }
        }

        issueMetadata.sort((a, b) => {
            const timeA = new Date(a.timestamp || a.uploadedAt).getTime();
            const timeB = new Date(b.timestamp || b.uploadedAt).getTime();
            return timeB - timeA;
        });

        return NextResponse.json({
            success: true,
            issues: issueMetadata,
            count: issueMetadata.length,
        });
    } catch (error) {
        console.error('Error fetching issues from Pinata:', error);
        return NextResponse.json(
            { error: 'Failed to fetch issues from Pinata' },
            { status: 500 }
        );
    }
}
