import { Injectable } from '@nestjs/common';
import { User, Order } from '@prisma/client';

/** 推荐人与买家任意两项重合 → 不计入首轮阶梯 */
@Injectable()
export class RiskService {
  checkSelfBrush(inviter: User, order: Pick<Order, 'receiverPhone' | 'receiverAddress'>, buyerOpenid: string): boolean {
    let matches = 0;
    if (inviter.openid === buyerOpenid) matches++;
    if (inviter.phone && inviter.phone === order.receiverPhone) matches++;
    if (inviter.openid && order.receiverAddress.includes(inviter.openid)) matches++;
    return matches >= 2;
  }

  /** 简化：openid 相同算一项；手机号相同算一项 */
  evaluate(inviter: User, buyer: User, order: Pick<Order, 'receiverPhone'>): boolean {
    let matches = 0;
    if (inviter.id === buyer.id || inviter.openid === buyer.openid) matches++;
    if (inviter.phone && order.receiverPhone && inviter.phone === order.receiverPhone) matches++;
    return matches >= 2;
  }
}
