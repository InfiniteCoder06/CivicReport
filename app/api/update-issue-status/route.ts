import { NextRequest, NextResponse } from 'next/server';
import { PinataSDK } from "pinata-web3";

export async function POST(request: NextRequest) {
    try {
        const { issueId, cid, newStatus, adminAddress } = await request.json();

        if (!issueId || !cid || !newStatus || !adminAddress) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const pinata = new PinataSDK({
            pinataJwt: process.env.PINATA_JWT!,
            pinataGateway: "orange-accurate-fowl-340.mypinata.cloud",
        });

        const response = await fetch(`https://orange-accurate-fowl-340.mypinata.cloud/ipfs/${cid}`);
        const currentMetadata = await response.json();

        const updatedMetadata = {
            ...currentMetadata,
            status: newStatus,
            updatedBy: adminAddress,
            updatedAt: new Date().toISOString(),
            statusHistory: [
                ...(currentMetadata.statusHistory || []),
                {
                    status: newStatus,
                    updatedBy: adminAddress,
                    timestamp: new Date().toISOString(),
                }
            ]
        };

        const upload = await pinata.upload.json(updatedMetadata);
        const newCid = upload.IpfsHash;

        return NextResponse.json({
            success: true,
            newCid,
            updatedMetadata,
        });
    } catch (error) {
        console.error('Error updating issue status:', error);
        return NextResponse.json(
            { error: 'Failed to update issue status' },
            { status: 500 }
        );
    }
}
